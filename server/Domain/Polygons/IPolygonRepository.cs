namespace Domain;

public interface IPolygonRepository
{
    Task<IReadOnlyList<MapPolygon>> GetAllAsync(CancellationToken cancellationToken);

    Task AddAsync(MapPolygon polygon, CancellationToken cancellationToken);

    Task<bool> DeleteAsync(string id, CancellationToken cancellationToken);

    Task DeleteAllAsync(CancellationToken cancellationToken);
}
