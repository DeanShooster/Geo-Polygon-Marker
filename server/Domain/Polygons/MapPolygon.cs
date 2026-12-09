namespace Domain;

/// <summary>A named polygon. Coordinates are stored in drawing order.</summary>
public class MapPolygon
{
    public string? Id { get; set; }

    public string Name { get; set; } = "";

    public List<GeoPoint> Coordinates { get; set; } = [];
}
