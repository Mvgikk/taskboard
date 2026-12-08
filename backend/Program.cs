using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;
using TaskBoard.Api.Data;
using Scalar.AspNetCore;
using TaskBoard.Api.Services;
using TaskBoard.Api.Exceptions;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(
            new JsonStringEnumConverter()
        );
    });

// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

builder.Services.AddDbContext<ApplicationDbContext>(
    options => options.UseSqlite(
        builder.Configuration.GetConnectionString(
            "DefaultConnection"
        )
    )
);

builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularClient", policy =>
    {
        policy.WithOrigins("http://localhost:4200")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

builder.Services.AddScoped<ProjectService>();
builder.Services.AddScoped<BoardStatusService>();
builder.Services.AddScoped<TaskService>();
builder.Services.AddScoped<BoardService>();

builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

var app = builder.Build();


// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();

}

app.UseExceptionHandler();

app.UseCors("AngularClient");

// app.UseHttpsRedirection();

// app.UseAuthorization();

app.MapControllers();

app.Run();
