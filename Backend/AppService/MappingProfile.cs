using AutoMapper;
using Dtos.Escuelas;
using Dtos.Alumnos;
using Dtos.Mentores;
using Dtos.Cursos;
using Dtos.Sesiones;
using Dtos.Actividades;
using Dtos.Inscripciones;
using Dtos.Asistencias;
using Dtos.Entregas;
using Entities.Escuelas;
using Entities.Alumno;
using Entities.Mentores;
using Entities.Cursos;
using Entities.Sesiones;
using Entities.Actividades;
using Entities.Inscripciones;
using Entities.Asistencias;
using Entities.Entregas;

namespace AppService
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            // Escuela
            CreateMap<EscuelaCreateDto, Escuela>();
            CreateMap<Escuela, EscuelaResponseDto>()
                .ForMember(dest => dest.CantidadAlumnos, opt => opt.MapFrom(src => src.Alumnos != null ? src.Alumnos.Count : 0));
            CreateMap<Escuela, EscuelaPatchDto>().ReverseMap();

            // Alumno
            CreateMap<AlumnoCreateDto, Alumno>();
            CreateMap<Alumno, AlumnoResponseDto>()
                .ForMember(dest => dest.NombreCompleto, opt => opt.MapFrom(src => $"{src.Nombre} {src.ApellidoPaterno} {src.ApellidoMaterno}".Trim()))
                .ForMember(dest => dest.EscuelaNombre, opt => opt.MapFrom(src => src.Escuela != null ? src.Escuela.Nombre : string.Empty))
                .ForMember(dest => dest.UserEmail, opt => opt.MapFrom(src => src.User != null ? src.User.Email : null));
            CreateMap<Alumno, AlumnoPatchDto>().ReverseMap();

            // Mentor
            CreateMap<MentorCreateDto, Mentor>();
            CreateMap<Mentor, MentorResponseDto>()
                .ForMember(dest => dest.NombreCompleto, opt => opt.MapFrom(src => $"{src.Nombre} {src.ApellidoPaterno} {src.ApellidoMaterno}".Trim()))
                .ForMember(dest => dest.CantidadCursos, opt => opt.MapFrom(src => src.Cursos != null ? src.Cursos.Count : 0))
                .ForMember(dest => dest.UserEmail, opt => opt.MapFrom(src => src.User != null ? src.User.Email : null));
            CreateMap<Mentor, MentorPatchDto>().ReverseMap();

            // Curso
            CreateMap<CursoCreateDto, Curso>();
            CreateMap<Curso, CursoResponseDto>()
                .ForMember(dest => dest.MentorNombre, opt => opt.MapFrom(src => src.Mentor != null ? $"{src.Mentor.Nombre} {src.Mentor.ApellidoPaterno}" : string.Empty))
                .ForMember(dest => dest.CantidadInscritos, opt => opt.MapFrom(src => src.Inscripciones != null ? src.Inscripciones.Count : 0))
                .ForMember(dest => dest.CantidadActividades, opt => opt.MapFrom(src => src.Actividades != null ? src.Actividades.Count : 0));
            CreateMap<Curso, CursoPatchDto>().ReverseMap();

            // Sesion
            CreateMap<SesionCreateDto, Sesion>();
            CreateMap<Sesion, SesionResponseDto>()
                .ForMember(dest => dest.CursoNombre, opt => opt.MapFrom(src => src.Curso != null ? src.Curso.Nombre : string.Empty))
                .ForMember(dest => dest.TotalAsistencias, opt => opt.MapFrom(src => src.Asistencias != null ? src.Asistencias.Count(a => a.Presente) : 0));
            CreateMap<Sesion, SesionPatchDto>().ReverseMap();

            // Actividad
            CreateMap<ActividadCreateDto, Actividad>();
            CreateMap<Actividad, ActividadResponseDto>()
                .ForMember(dest => dest.CursoNombre, opt => opt.MapFrom(src => src.Curso != null ? src.Curso.Nombre : string.Empty))
                .ForMember(dest => dest.TotalEntregas, opt => opt.MapFrom(src => src.Entregas != null ? src.Entregas.Count : 0));
            CreateMap<Actividad, ActividadPatchDto>().ReverseMap();

            // Inscripcion
            CreateMap<InscripcionCreateDto, Inscripcion>();
            CreateMap<Inscripcion, InscripcionResponseDto>()
                .ForMember(dest => dest.AlumnoNombre, opt => opt.MapFrom(src => src.Alumno != null ? $"{src.Alumno.Nombre} {src.Alumno.ApellidoPaterno}" : string.Empty))
                .ForMember(dest => dest.AlumnoEmail, opt => opt.MapFrom(src => src.Alumno != null ? src.Alumno.Email : string.Empty))
                .ForMember(dest => dest.EscuelaNombre, opt => opt.MapFrom(src => src.Alumno != null && src.Alumno.Escuela != null ? src.Alumno.Escuela.Nombre : string.Empty))
                .ForMember(dest => dest.CursoNombre, opt => opt.MapFrom(src => src.Curso != null ? src.Curso.Nombre : string.Empty));

            // Asistencia
            CreateMap<AsistenciaCreateDto, Asistencia>();
            CreateMap<Asistencia, AsistenciaResponseDto>()
                .ForMember(dest => dest.NumeroSesion, opt => opt.MapFrom(src => src.Sesion != null ? src.Sesion.NumeroSesion : 0))
                .ForMember(dest => dest.TemaSesion, opt => opt.MapFrom(src => src.Sesion != null ? src.Sesion.Tema : string.Empty))
                .ForMember(dest => dest.AlumnoNombre, opt => opt.MapFrom(src => src.Alumno != null ? $"{src.Alumno.Nombre} {src.Alumno.ApellidoPaterno}" : string.Empty));
            CreateMap<Asistencia, AsistenciaPatchDto>().ReverseMap();

            // Entrega
            CreateMap<EntregaCreateDto, Entrega>();
            CreateMap<Entrega, EntregaResponseDto>()
                .ForMember(dest => dest.ActividadTitulo, opt => opt.MapFrom(src => src.Actividad != null ? src.Actividad.Titulo : string.Empty))
                .ForMember(dest => dest.AlumnoNombre, opt => opt.MapFrom(src => src.Alumno != null ? $"{src.Alumno.Nombre} {src.Alumno.ApellidoPaterno}" : string.Empty));
            CreateMap<Entrega, EntregaPatchDto>().ReverseMap();
        }
    }
}
