using Domain;

namespace Service;

public interface IObjectService
{
    Task<IReadOnlyList<MapObject>> GetAllAsync(CancellationToken cancellationToken);

    /// <summary>Stores the posted objects and returns the updated collection.</summary>
    Task<IReadOnlyList<MapObject>> SaveAsync(IReadOnlyList<MapObject> mapObjects, CancellationToken cancellationToken);

    Task<IReadOnlyList<MapObject>> DeleteAsync(string id, CancellationToken cancellationToken);
}
