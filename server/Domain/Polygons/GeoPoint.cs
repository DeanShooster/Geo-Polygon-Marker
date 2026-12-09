namespace Domain;

public class GeoPoint
{
    public double Lat { get; set; }

    public double Lng { get; set; }

    public static void EnsureValid(IEnumerable<GeoPoint> points)
    {
        foreach (var point in points)
        {
            if (point.Lat is < -90 or > 90 || point.Lng is < -180 or > 180 || !double.IsFinite(point.Lat) || !double.IsFinite(point.Lng))
            {
                throw new ArgumentException("Coordinates are out of range.");
            }
        }
    }
}
