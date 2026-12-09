using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Data;

public class PolygonDocument
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = "";

    public string Type { get; set; } = "Feature";

    public PolygonGeometry Geometry { get; set; } = new();

    public PolygonProperties Properties { get; set; } = new();
}

public class PolygonGeometry
{
    public string Type { get; set; } = "Polygon";

    /// <summary>GeoJSON rings. Each position is [longitude, latitude].</summary>
    public double[][][] Coordinates { get; set; } = [];
}

public class PolygonProperties
{
    public string Name { get; set; } = "";
}
