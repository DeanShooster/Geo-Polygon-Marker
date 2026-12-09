namespace Data;

public class MongoSettings
{
    public string ConnectionString { get; set; } = "mongodb://localhost:27017/?serverSelectionTimeoutMS=3000";

    public string Database { get; set; } = "exercise";
}
