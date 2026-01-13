using AppService.Alumnos;
using Dtos.Alumnos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.JsonPatch;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class AlumnosController : ControllerBase
    {
        private readonly IAlumnoAppService _appService;

        public AlumnosController(IAlumnoAppService appService)
        {
            _appService = appService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result = await _appService.GetAllAlumnosAsync();
            return Ok(result);
        }

        [HttpGet("escuela/{escuelaId}")]
        public async Task<IActionResult> GetByEscuela(int escuelaId)
        {
            var result = await _appService.GetAlumnosByEscuelaAsync(escuelaId);
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _appService.GetAlumnoAsync(id);
            return Ok(result);
        }

        [HttpPost]
        [Authorize(Roles = "Admin, Mentor")]
        public async Task<IActionResult> Create(AlumnoCreateDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var created = await _appService.CreateAlumnoAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpPatch("{id}")]
        [Authorize(Roles = "Admin, Mentor")]
        public async Task<IActionResult> Patch(int id, [FromBody] JsonPatchDocument<AlumnoPatchDto> patchDoc)
        {
            if (patchDoc == null)
                return BadRequest("El documento de parche es nulo.");

            var updated = await _appService.PatchAlumnoAsync(id, patchDoc);
            return Ok(updated);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin, Mentor")]
        public async Task<IActionResult> Update(int id, [FromBody] AlumnoPatchDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var updated = await _appService.UpdateAlumnoAsync(id, dto);
            return Ok(updated);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            await _appService.DeleteAlumnoAsync(id);
            return NoContent();
        }
    }
}
