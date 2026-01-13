using AppService.Cursos;
using Dtos.Cursos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.JsonPatch;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class CursosController : ControllerBase
    {
        private readonly ICursoAppService _appService;

        public CursosController(ICursoAppService appService)
        {
            _appService = appService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result = await _appService.GetAllCursosAsync();
            return Ok(result);
        }

        [HttpGet("mentor/{mentorId}")]
        public async Task<IActionResult> GetByMentor(int mentorId)
        {
            var result = await _appService.GetCursosByMentorAsync(mentorId);
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _appService.GetCursoAsync(id);
            return Ok(result);
        }

        [HttpPost]
        [Authorize(Roles = "Admin, Mentor")]
        public async Task<IActionResult> Create(CursoCreateDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var created = await _appService.CreateCursoAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpPatch("{id}")]
        [Authorize(Roles = "Admin, Mentor")]
        public async Task<IActionResult> Patch(int id, [FromBody] JsonPatchDocument<CursoPatchDto> patchDoc)
        {
            if (patchDoc == null)
                return BadRequest("El documento de parche es nulo.");

            var updated = await _appService.PatchCursoAsync(id, patchDoc);
            return Ok(updated);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            await _appService.DeleteCursoAsync(id);
            return NoContent();
        }
    }
}
