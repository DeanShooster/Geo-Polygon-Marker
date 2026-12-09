using Domain;

namespace Service;

public class PolygonService(IPolygonRepository polygons) : IPolygonService
{
    public Task<IReadOnlyList<MapPolygon>> GetAllAsync(CancellationToken cancellationToken)
    {
        return polygons.GetAllAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<MapPolygon>> SaveAsync(MapPolygon polygon, CancellationToken cancellationToken)
    {
        polygon.Name = string.IsNullOrWhiteSpace(polygon.Name) ? "Polygon" : polygon.Name.Trim();
        var distinctPoints = polygon.Coordinates
            .Select(point => (Math.Round(point.Lat, 6), Math.Round(point.Lng, 6)))
            .Distinct()
            .Count();
        if (distinctPoints < 3)
        {
            throw new ArgumentException("A polygon needs at least 3 different points.");
        }

        GeoPoint.EnsureValid(polygon.Coordinates);
        await polygons.AddAsync(polygon, cancellationToken);
        return await polygons.GetAllAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<MapPolygon>> DeleteAsync(string id, CancellationToken cancellationToken)
    {
        var deleted = await polygons.DeleteAsync(id, cancellationToken);
        if (!deleted)
        {
            throw new KeyNotFoundException();
        }

        return await polygons.GetAllAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<MapPolygon>> DeleteAllAsync(CancellationToken cancellationToken)
    {
        await polygons.DeleteAllAsync(cancellationToken);
        return await polygons.GetAllAsync(cancellationToken);
    }
}
