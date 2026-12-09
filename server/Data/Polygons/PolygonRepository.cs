using Domain;
using MongoDB.Bson;
using MongoDB.Driver;

namespace Data;

public class PolygonRepository(IMongoDatabase database) : IPolygonRepository
{
    private readonly IMongoCollection<PolygonDocument> _polygons = database.GetCollection<PolygonDocument>("polygons");

    public Task<IReadOnlyList<MapPolygon>> GetAllAsync(CancellationToken cancellationToken)
    {
        return MongoGuard.Run(async () =>
        {
            var documents = await _polygons.Find(Builders<PolygonDocument>.Filter.Empty)
                .ToListAsync(cancellationToken);
            return (IReadOnlyList<MapPolygon>)documents.Select(ToModel).ToList();
        });
    }

    public Task AddAsync(MapPolygon polygon, CancellationToken cancellationToken)
    {
        return MongoGuard.Run(async () =>
        {
            await _polygons.InsertOneAsync(ToDocument(polygon), cancellationToken: cancellationToken);
            return true;
        });
    }

    public Task<bool> DeleteAsync(string id, CancellationToken cancellationToken)
    {
        return MongoGuard.Run(async () =>
        {
            if (!ObjectId.TryParse(id, out _))
            {
                return false;
            }

            var result = await _polygons.DeleteOneAsync(
                document => document.Id == id,
                cancellationToken);
            return result.DeletedCount > 0;
        });
    }

    public Task DeleteAllAsync(CancellationToken cancellationToken)
    {
        return MongoGuard.Run(async () =>
        {
            await _polygons.DeleteManyAsync(Builders<PolygonDocument>.Filter.Empty, cancellationToken);
            return true;
        });
    }

    private static PolygonDocument ToDocument(MapPolygon polygon)
    {
        var ring = polygon.Coordinates
            .Select(point => new[] { point.Lng, point.Lat })
            .ToList();
        var first = ring[0];
        var last = ring[^1];
        if (first[0] != last[0] || first[1] != last[1])
        {
            ring.Add([first[0], first[1]]);
        }

        return new PolygonDocument
        {
            Id = ObjectId.GenerateNewId().ToString(),
            Geometry = new PolygonGeometry { Coordinates = [[.. ring]] },
            Properties = new PolygonProperties { Name = polygon.Name },
        };
    }

    private static MapPolygon ToModel(PolygonDocument document)
    {
        var ring = document.Geometry.Coordinates.FirstOrDefault() ?? [];
        var coordinates = ring
            .Where(position => position.Length >= 2)
            .Select(position => new GeoPoint { Lng = position[0], Lat = position[1] })
            .ToList();

        if (coordinates.Count > 1 && SamePoint(coordinates[0], coordinates[^1]))
        {
            coordinates.RemoveAt(coordinates.Count - 1);
        }

        return new MapPolygon
        {
            Id = document.Id,
            Name = document.Properties.Name,
            Coordinates = coordinates,
        };
    }

    private static bool SamePoint(GeoPoint left, GeoPoint right)
    {
        return Math.Abs(left.Lat - right.Lat) < 0.0000001
            && Math.Abs(left.Lng - right.Lng) < 0.0000001;
    }
}
