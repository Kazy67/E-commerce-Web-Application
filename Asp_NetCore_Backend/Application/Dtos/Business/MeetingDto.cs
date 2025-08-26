namespace Application.Dtos.Business
{
    public class MeetingDto
    {
        public string Title { get; set; }
        public string? Description { get; set; }
        public string StartTime { get; set; }
        public string? EndTime { get; set; }
        public string? CreatedBy { get; set; }
    }
}
