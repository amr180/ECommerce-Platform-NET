using ECommerce_Platform_NET.Business.Services.IServices;
using ECommerce_Platform_NET.Data;
using ECommerce_Platform_NET.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore.Metadata.Internal;

namespace ECommerce_Platform_NET.Controllers
{
    public class CategoryController : Controller
    {
        private readonly ICategoryService _categoryService;
        public CategoryController(ICategoryService categoryService)
        {
            _categoryService = categoryService;
        }
        public IActionResult Index()
        {
            var categories = _categoryService.GetAllCategoriesAsync();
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
            if (!String.IsNullOrEmpty(category.Name) && _context.Categories.Any(c => c.Name.ToLower() == category.Name.ToLower()))
            {
                ModelState.AddModelError("", "The Name is aready exists ");
            }
            if (ModelState.IsValid)
            {
                _context.Categories.Add(category);
                _context.SaveChanges();
                TempData["success"] = "Category created successfully";
                return RedirectToAction("Index");
            }
            return View("Create", category);
        }
        public IActionResult Update(int? id)
        {
            if(id==null || id ==0)
            {
                return NotFound();
            }
            var category = _context.Categories.Find(id);
            if (category == null)
            {
                return NotFound();
            }
            return View(category);
        }
        [HttpPost]
        [ValidateAntiForgeryToken] //the [ValidateAntiForgeryToken] attribute is used to prevent Cross-Site Request Forgery (CSRF) attacks. It ensures that the form submission is coming from the same site and not from a malicious source.
        [ActionName("Update")]
        public IActionResult UpdatePost(Category category)
        {
            if (!String.IsNullOrEmpty(category.Name)
                && _context.Categories.Any(c => c.Name.ToLower() == category.Name.ToLower() && c.Id_Category != category.Id_Category))
            {
                ModelState.AddModelError("", "The Name is aready exists ");
            }
            if (ModelState.IsValid)
            {
                _context.Categories.Update(category);
                _context.SaveChanges();
                TempData["success"] = "Category updated successfully";
                return RedirectToAction("Index");
            }
            return View("Update", category);
        }
        public IActionResult Delete(int? id)
        {
            if (id == null || id == 0)
            {
                return NotFound();
            }
            var category = _context.Categories.Find(id);
            if (category == null)
            {
                return NotFound();
            }
            return View(category);
        }
        [HttpPost]
        [ValidateAntiForgeryToken] //the [ValidateAntiForgeryToken] attribute is used to prevent Cross-Site Request Forgery (CSRF) attacks. It ensures that the form submission is coming from the same site and not from a malicious source.
        [ActionName("Delete")]
        public IActionResult DeletePost(int id)
        {
            var category = _context.Categories.Find(id);
            if (category == null)
            {
                return NotFound();
            }
                _context.Categories.Remove(category);
                _context.SaveChanges();
            TempData["success"] = "Category deleted successfully";
            return RedirectToAction("Index");
        }
    }
}
