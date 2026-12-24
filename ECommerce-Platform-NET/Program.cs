using ECommerce_Platform_NET.Data;
using Microsoft.Extensions.Options;
using Microsoft.EntityFrameworkCore;
using ECommerce_Platform_NET.Business.Services.IServices;
using ECommerce_Platform_NET.Business.Services;
namespace ECommerce_Platform_NET
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // Add services to the container.
            builder.Services.AddControllersWithViews();
            builder.Services.AddDbContext<ApplicationDbContext>(options => {
                options.UseSqlServer(builder.Configuration.GetSection("ConnectionStrings:DefaultConnection").Value);
                });
            builder.Services.AddScoped<ICategoryService,CategoryService>();
            var app = builder.Build();


            // Configure the HTTP request pipeline.
            if (!app.Environment.IsDevelopment())
            {
                app.UseExceptionHandler("/Category/Error");
                // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
                app.UseHsts();
            }

            app.UseHttpsRedirection();
            app.UseRouting();

            app.UseAuthorization();

            app.MapStaticAssets();
            app.MapControllerRoute(
                //the defualt page 
                name: "default",
                pattern: "{controller=Category}/{action=Index}/{id?}")
                .WithStaticAssets();

            app.Run();
        }
    }
}
