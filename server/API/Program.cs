using Data;
using Domain;
using Microsoft.AspNetCore.Diagnostics;
using Service;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
builder.Services.AddData(builder.Configuration);
builder.Services.AddServices();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddCors(options =>
{
    options.AddPolicy("Client", policy =>
    {
        policy.WithOrigins(builder.Configuration.GetSection("Cors:Origins").Get<string[]>() ?? [])
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseExceptionHandler(handler =>
{
    handler.Run(async context =>
    {
        var exception = context.Features.Get<IExceptionHandlerFeature>()?.Error;
        var (status, message) = exception switch
        {
            ArgumentException argument => (StatusCodes.Status400BadRequest, argument.Message),
            KeyNotFoundException => (StatusCodes.Status404NotFound, "Item was not found."),
            DataStoreException dataStore => (StatusCodes.Status503ServiceUnavailable, dataStore.Message),
            _ => (StatusCodes.Status500InternalServerError, "Unexpected error."),
        };

        context.Response.StatusCode = status;
        await context.Response.WriteAsJsonAsync(new { message });
    });
});

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseCors("Client");

app.UseAuthorization();

app.MapControllers();

app.Run();
