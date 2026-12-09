using Domain;

namespace Service;

public interface IPolygonService
{
    Task<IReadOnlyList<MapPolygon>> GetAllAsync(CancellationToken cancellationToken);

    /// <summary>Stores one polygon and returns the updated collection.</summary>
    Task<IReadOnlyList<MapPolygon>> SaveAsync(MapPolygon polygon, CancellationToken cancellationToken);

    Task<IReadOnlyList<MapPolygon>> DeleteAsync(string id, CancellationToken cancellationToken);

    Task<IReadOnlyList<MapPolygon>> DeleteAllAsync(CancellationToken cancellationToken);
}
