using Domain;

namespace Service;

public class ObjectService(IObjectRepository objects) : IObjectService
{
    public Task<IReadOnlyList<MapObject>> GetAllAsync(CancellationToken cancellationToken)
    {
        return objects.GetAllAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<MapObject>> SaveAsync(IReadOnlyList<MapObject> mapObjects, CancellationToken cancellationToken)
    {
        if (mapObjects.Count == 0)
        {
            throw new ArgumentException("Save at least one object.");
        }

        foreach (var mapObject in mapObjects)
        {
            mapObject.Name = string.IsNullOrWhiteSpace(mapObject.Name) ? "Object" : mapObject.Name.Trim();
            mapObject.Image = NormalizeImage(mapObject.Image);
            if (mapObject.Image is not null)
            {
                mapObject.Symbol = "custom";
            }
            else if (mapObject.Symbol is not ("marker" or "jeep"))
            {
                mapObject.Symbol = "marker";
            }

            GeoPoint.EnsureValid([new GeoPoint { Lat = mapObject.Lat, Lng = mapObject.Lng }]);
        }

        await objects.AddManyAsync(mapObjects, cancellationToken);
        return await objects.GetAllAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<MapObject>> DeleteAsync(string id, CancellationToken cancellationToken)
    {
        var deleted = await objects.DeleteAsync(id, cancellationToken);
        if (!deleted)
        {
            throw new KeyNotFoundException();
        }

        return await objects.GetAllAsync(cancellationToken);
    }

    private const int MaxImageLength = 750_000;

    private static string? NormalizeImage(string? image)
    {
        if (string.IsNullOrWhiteSpace(image))
        {
            return null;
        }

        var value = image.Trim();
        if (value.Length > MaxImageLength || !IsCustomImage(value))
        {
            throw new ArgumentException("Custom mark must be a PNG, JPEG, WEBP, or GIF under 512 KB.");
        }

        return value;
    }

    private static bool IsCustomImage(string image)
    {
        return image.StartsWith("data:image/png;base64,", StringComparison.OrdinalIgnoreCase)
            || image.StartsWith("data:image/jpeg;base64,", StringComparison.OrdinalIgnoreCase)
            || image.StartsWith("data:image/webp;base64,", StringComparison.OrdinalIgnoreCase)
            || image.StartsWith("data:image/gif;base64,", StringComparison.OrdinalIgnoreCase);
    }
}
