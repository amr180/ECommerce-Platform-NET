using ECommerce_Platform_NET.Data;
using ECommerce_Platform_NET.Models;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce_Platform_NET.Controllers
{
    public class CategoryController : Controller
    {
        private readonly ApplicationDbContext _context;
        public CategoryController(ApplicationDbContext context)
        {
            _context = context;
        }
        public IActionResult Index()
        {
            var categories = _context.Categories.ToList();
            return View("Index", categories);
        }
        public IActionResult Create()
        {
            return View();
        }
        [HttpPost]
        [ValidateAntiForgeryToken] //the [ValidateAntiForgeryToken] attribute is used to prevent Cross-Site Request Forgery (CSRF) attacks. It ensures that the form submission is coming from the same site and not from a malicious source.
        [ActionName("Create")]
        public IActionResult CreatePost(Category category)
        {
            _context.Categories.Add(category);
            _context.SaveChanges();
            return RedirectToAction("Index");
        }
    }
}
