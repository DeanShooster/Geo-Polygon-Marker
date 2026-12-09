using Microsoft.Extensions.DependencyInjection;

namespace Service;

public static class DependencyInjection
{
    public static IServiceCollection AddServices(this IServiceCollection services)
    {
        services.AddScoped<IPolygonService, PolygonService>();
        services.AddScoped<IObjectService, ObjectService>();
        return services;
    }
}
