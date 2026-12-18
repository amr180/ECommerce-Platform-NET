using System.ComponentModel.DataAnnotations;

namespace ECommerce_Platform_NET.Models
{
    public class Category
    {
        [Key]
        public int Id_Category { get; set; }
        [Required(ErrorMessage = "Name is required")]
        [MaxLength(100, ErrorMessage = "Name cannot exceed 100 characters")]
        public string Name { get; set; } = string.Empty;
        [Range(1,100, ErrorMessage = "Display Order must be between 1 and 100")]
        public int DisplayOrder { get; set; }
        public string Description { get; set; } = string.Empty;
        public string Note { get; set; } = string.Empty;
    }
}
