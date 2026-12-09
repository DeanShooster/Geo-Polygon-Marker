using Domain;
using MongoDB.Bson;
using MongoDB.Driver;

namespace Data;

public class ObjectRepository(IMongoDatabase database) : IObjectRepository
{
    private readonly IMongoCollection<ObjectDocument> _objects = database.GetCollection<ObjectDocument>("objects");

    public Task<IReadOnlyList<MapObject>> GetAllAsync(CancellationToken cancellationToken)
    {
        return MongoGuard.Run(async () =>
        {
            var documents = await _objects.Find(Builders<ObjectDocument>.Filter.Empty)
                .ToListAsync(cancellationToken);
            return (IReadOnlyList<MapObject>)documents.Select(ToModel).ToList();
        });
    }

    public Task AddManyAsync(IReadOnlyList<MapObject> mapObjects, CancellationToken cancellationToken)
    {
        return MongoGuard.Run(async () =>
        {
            if (mapObjects.Count == 0)
            {
                return true;
            }

            await _objects.InsertManyAsync(
                mapObjects.Select(ToDocument).ToList(),
                cancellationToken: cancellationToken);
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

            var result = await _objects.DeleteOneAsync(document => document.Id == id, cancellationToken);
            return result.DeletedCount > 0;
        });
    }

    private static ObjectDocument ToDocument(MapObject mapObject)
    {
        return new ObjectDocument
        {
            Id = ObjectId.GenerateNewId().ToString(),
            Geometry = new PointGeometry { Coordinates = [mapObject.Lng, mapObject.Lat] },
            Properties = new ObjectProperties
            {
                Name = mapObject.Name,
                Symbol = mapObject.Symbol,
                Image = mapObject.Image,
            },
        };
    }

    private static MapObject ToModel(ObjectDocument document)
    {
        var coordinates = document.Geometry.Coordinates;
        return new MapObject
        {
            Id = document.Id,
            Name = document.Properties.Name,
            Symbol = document.Properties.Symbol,
            Image = document.Properties.Image,
            Lng = coordinates.Length > 0 ? coordinates[0] : 0,
            Lat = coordinates.Length > 1 ? coordinates[1] : 0,
        };
    }
}
