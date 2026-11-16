using Microsoft.AspNetCore.Mvc;
using System.Diagnostics;

namespace ECommerce_Platform_NET.Controllers
{
    public class HomeController : Controller
    {
        public IActionResult Index()
        {
            //لو مكتبتش عنوان الصفحة هيروح اتوماتيك لاسم لعنوان الاننترفيس
            return View("Privacy");
        }

        public IActionResult Privacy()
        {
            return View();
        }

    }
}
