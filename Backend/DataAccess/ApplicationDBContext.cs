using Entities.Actividades;
using Entities.Alumno;
using Entities.Asistencias;
using Entities.Cursos;
using Entities.Entregas;
using Entities.Escuelas;
using Entities.Inscripciones;
using Entities.Mentores;
using Entities.Sesiones;
using Entities.Users;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace DataAccess
{
    public class ApplicationDBContext : IdentityDbContext<ApplicationUser, IdentityRole<int>, int>
    {
        public ApplicationDBContext(DbContextOptions<ApplicationDBContext> options) : base(options) { }

        public DbSet<Escuela> Escuelas { get; set; }
        public DbSet<Alumno> Alumnos { get; set; }
        public DbSet<Mentor> Mentores { get; set; }
        public DbSet<Curso> Cursos { get; set; }
        public DbSet<Sesion> Sesiones { get; set; }
        public DbSet<Actividad> Actividades { get; set; }
        public DbSet<Inscripcion> Inscripciones { get; set; }
        public DbSet<Asistencia> Asistencias { get; set; }
        public DbSet<Entrega> Entregas { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Índice único para evitar inscripciones duplicadas
            modelBuilder.Entity<Inscripcion>()
                .HasIndex(i => new { i.AlumnoId, i.CursoId })
                .IsUnique();

            // Índice único para evitar asistencias duplicadas por sesión
            modelBuilder.Entity<Asistencia>()
                .HasIndex(a => new { a.SesionId, a.AlumnoId })
                .IsUnique();

            // Índice único para evitar entregas duplicadas
            modelBuilder.Entity<Entrega>()
                .HasIndex(e => new { e.ActividadId, e.AlumnoId })
                .IsUnique();

            // Relación Escuela -> Alumnos
            modelBuilder.Entity<Escuela>()
                .HasMany(e => e.Alumnos)
                .WithOne(a => a.Escuela)
                .HasForeignKey(a => a.EscuelaId)
                .OnDelete(DeleteBehavior.Restrict);

            // Relación Mentor -> Cursos
            modelBuilder.Entity<Mentor>()
                .HasMany(m => m.Cursos)
                .WithOne(c => c.Mentor)
                .HasForeignKey(c => c.MentorId)
                .OnDelete(DeleteBehavior.Restrict);

            // Relación Curso -> Sesiones
            modelBuilder.Entity<Curso>()
                .HasMany(c => c.Sesiones)
                .WithOne(s => s.Curso)
                .HasForeignKey(s => s.CursoId)
                .OnDelete(DeleteBehavior.Cascade);

            // Relación Curso -> Actividades
            modelBuilder.Entity<Curso>()
                .HasMany(c => c.Actividades)
                .WithOne(a => a.Curso)
                .HasForeignKey(a => a.CursoId)
                .OnDelete(DeleteBehavior.Cascade);

            // Relación Curso -> Inscripciones
            modelBuilder.Entity<Curso>()
                .HasMany(c => c.Inscripciones)
                .WithOne(i => i.Curso)
                .HasForeignKey(i => i.CursoId)
                .OnDelete(DeleteBehavior.Cascade);

            // Relación Alumno -> Inscripciones
            modelBuilder.Entity<Alumno>()
                .HasMany(a => a.Inscripciones)
                .WithOne(i => i.Alumno)
                .HasForeignKey(i => i.AlumnoId)
                .OnDelete(DeleteBehavior.Restrict);

            // Relación Sesion -> Asistencias
            modelBuilder.Entity<Sesion>()
                .HasMany(s => s.Asistencias)
                .WithOne(a => a.Sesion)
                .HasForeignKey(a => a.SesionId)
                .OnDelete(DeleteBehavior.Cascade);

            // Relación Alumno -> Asistencias
            modelBuilder.Entity<Alumno>()
                .HasMany(a => a.Asistencias)
                .WithOne(asist => asist.Alumno)
                .HasForeignKey(asist => asist.AlumnoId)
                .OnDelete(DeleteBehavior.Restrict);

            // Relación Actividad -> Entregas
            modelBuilder.Entity<Actividad>()
                .HasMany(a => a.Entregas)
                .WithOne(e => e.Actividad)
                .HasForeignKey(e => e.ActividadId)
                .OnDelete(DeleteBehavior.Cascade);

            // Relación Alumno -> Entregas
            modelBuilder.Entity<Alumno>()
                .HasMany(a => a.Entregas)
                .WithOne(e => e.Alumno)
                .HasForeignKey(e => e.AlumnoId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}

