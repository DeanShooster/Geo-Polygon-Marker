using Domain;
using MongoDB.Driver;

namespace Data;

internal static class MongoGuard
{
    public static async Task<T> Run<T>(Func<Task<T>> action)
    {
        try
        {
            return await action();
        }
        catch (Exception exception) when (exception is MongoException or TimeoutException)
        {
            throw new DataStoreException("Database is unavailable.", exception);
        }
    }
}
