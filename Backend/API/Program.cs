using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using DataAccess;
using DataAccess.Repository;
using Entities.Users;
using Entities.Escuelas;
using Entities.Alumno;
using Entities.Mentores;
using Entities.Cursos;
using Entities.Sesiones;
using Entities.Actividades;
using Entities.Inscripciones;
using Entities.Asistencias;
using Entities.Entregas;
using AppService;
using AppService.AuthServices;
using AppService.Escuelas;
using AppService.Alumnos;
using AppService.Mentores;
using AppService.Cursos;
using AppService.Sesiones;
using AppService.Actividades;
using AppService.Inscripciones;
using AppService.Asistencias;
using AppService.Entregas;
using API.Middleware;

var builder = WebApplication.CreateBuilder(args);

// Configurar base de datos
builder.Services.AddDbContext<ApplicationDBContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// Configurar Identity
builder.Services.AddIdentity<ApplicationUser, IdentityRole<int>>()
    .AddEntityFrameworkStores<ApplicationDBContext>()
    .AddDefaultTokenProviders();

// Configurar JWT
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var secretKey = jwtSettings["Secret"];

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtSettings["Issuer"],
        ValidAudience = jwtSettings["Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey!))
    };
});

// Inyección de dependencias - Repository
builder.Services.AddScoped<IRepository<Escuela>, Repository<Escuela>>();
builder.Services.AddScoped<IRepository<Alumno>, Repository<Alumno>>();
builder.Services.AddScoped<IRepository<Mentor>, Repository<Mentor>>();
builder.Services.AddScoped<IRepository<Curso>, Repository<Curso>>();
builder.Services.AddScoped<IRepository<Sesion>, Repository<Sesion>>();
builder.Services.AddScoped<IRepository<Actividad>, Repository<Actividad>>();
builder.Services.AddScoped<IRepository<Inscripcion>, Repository<Inscripcion>>();
builder.Services.AddScoped<IRepository<Asistencia>, Repository<Asistencia>>();
builder.Services.AddScoped<IRepository<Entrega>, Repository<Entrega>>();

// Configurar CORS
var corsPolicy = "AllowSpecificOrigins";
builder.Services.AddCors(options =>
{
    options.AddPolicy(corsPolicy, policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Inyección de dependencias - Services
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IEscuelaAppService, EscuelaAppService>();
builder.Services.AddScoped<IAlumnoAppService, AlumnoAppService>();
builder.Services.AddScoped<IMentorAppService, MentorAppService>();
builder.Services.AddScoped<ICursoAppService, CursoAppService>();
builder.Services.AddScoped<ISesionAppService, SesionAppService>();
builder.Services.AddScoped<IActividadAppService, ActividadAppService>();
builder.Services.AddScoped<IInscripcionAppService, InscripcionAppService>();
builder.Services.AddScoped<IAsistenciaAppService, AsistenciaAppService>();
builder.Services.AddScoped<IEntregaAppService, EntregaAppService>();

// Configurar AutoMapper
builder.Services.AddAutoMapper(typeof(MappingProfile));

// Add services to the container
builder.Services.AddControllers().AddNewtonsoftJson();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseExceptionHandlingMiddleware();

app.UseAuthentication();
app.UseAuthorization();

app.UseCors(corsPolicy);

app.MapControllers();

// Seed roles y usuarios de prueba
using (var scope = app.Services.CreateScope())
{
    var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole<int>>>();
    var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
    
    string[] roles = { "Admin", "Mentor", "Alumno" };

    foreach (var role in roles)
    {
        if (!await roleManager.RoleExistsAsync(role))
        {
            await roleManager.CreateAsync(new IdentityRole<int>(role));
        }
    }

    // Crear usuario Admin
    if (await userManager.FindByEmailAsync("admin@academia.com") == null)
    {
        var adminUser = new ApplicationUser
        {
            UserName = "admin@academia.com",
            Email = "admin@academia.com",
            UserType = "Admin",
            EmailConfirmed = true
        };
        var result = await userManager.CreateAsync(adminUser, "Admin123!");
        if (result.Succeeded)
        {
            await userManager.AddToRoleAsync(adminUser, "Admin");
        }
    }

    // Crear usuario Mentor
    if (await userManager.FindByEmailAsync("mentor@academia.com") == null)
    {
        var mentorUser = new ApplicationUser
        {
            UserName = "mentor@academia.com",
            Email = "mentor@academia.com",
            UserType = "Mentor",
            EmailConfirmed = true
        };
        var result = await userManager.CreateAsync(mentorUser, "Mentor123!");
        if (result.Succeeded)
        {
            await userManager.AddToRoleAsync(mentorUser, "Mentor");
        }
    }

    // Crear usuario Alumno
    if (await userManager.FindByEmailAsync("alumno@academia.com") == null)
    {
        var alumnoUser = new ApplicationUser
        {
            UserName = "alumno@academia.com",
            Email = "alumno@academia.com",
            UserType = "Alumno",
            EmailConfirmed = true
        };
        var result = await userManager.CreateAsync(alumnoUser, "Alumno123!");
        if (result.Succeeded)
        {
            await userManager.AddToRoleAsync(alumnoUser, "Alumno");
        }
    }
}

app.Run();
