namespace Domain;

public interface IObjectRepository
{
    Task<IReadOnlyList<MapObject>> GetAllAsync(CancellationToken cancellationToken);

    Task AddManyAsync(IReadOnlyList<MapObject> mapObjects, CancellationToken cancellationToken);

    Task<bool> DeleteAsync(string id, CancellationToken cancellationToken);
}
