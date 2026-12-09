using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Data;

public class ObjectDocument
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = "";

    public string Type { get; set; } = "Feature";

    public PointGeometry Geometry { get; set; } = new();

    public ObjectProperties Properties { get; set; } = new();
}

public class PointGeometry
{
    public string Type { get; set; } = "Point";

    /// <summary>GeoJSON position: [longitude, latitude].</summary>
    public double[] Coordinates { get; set; } = [];
}

public class ObjectProperties
{
    public string Name { get; set; } = "";

    public string Symbol { get; set; } = "marker";

    public string? Image { get; set; }
}
