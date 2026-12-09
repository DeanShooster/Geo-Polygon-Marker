using Domain;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using MongoDB.Bson.Serialization.Conventions;
using MongoDB.Driver;

namespace Data;

public static class DependencyInjection
{
    public static IServiceCollection AddData(this IServiceCollection services, IConfiguration configuration)
    {
        var convention = new ConventionPack { new CamelCaseElementNameConvention() };
        ConventionRegistry.Register("exercise-camel", convention, type => type.Namespace == typeof(PolygonDocument).Namespace);

        services.Configure<MongoSettings>(configuration.GetSection("Mongo"));
        services.AddSingleton<IMongoClient>(provider =>
        {
            var settings = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<MongoSettings>>().Value;
            return new MongoClient(settings.ConnectionString);
        });
        services.AddSingleton<IMongoDatabase>(provider =>
        {
            var settings = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<MongoSettings>>().Value;
            return provider.GetRequiredService<IMongoClient>().GetDatabase(settings.Database);
        });
        services.AddScoped<IPolygonRepository, PolygonRepository>();
        services.AddScoped<IObjectRepository, ObjectRepository>();
        return services;
    }
}
