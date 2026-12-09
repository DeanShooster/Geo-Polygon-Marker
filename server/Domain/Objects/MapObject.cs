namespace Domain;

/// <summary>A map marker. Symbol is "marker", "jeep", or "custom" when an image is stored.</summary>
public class MapObject
{
    public string? Id { get; set; }

    public string Name { get; set; } = "";

    public string Symbol { get; set; } = "marker";

    public string? Image { get; set; }

    public double Lat { get; set; }

    public double Lng { get; set; }
}
