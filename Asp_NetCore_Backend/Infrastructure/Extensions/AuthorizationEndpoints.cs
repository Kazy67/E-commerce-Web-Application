using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Routing;

namespace Infrastructure.Extensions
{
    public static class AuthorizationEndpoints
    {
        public static IEndpointRouteBuilder MapAuthorizationEndPoints(this IEndpointRouteBuilder app)
        {
            app.MapGet("/ManagerOnly", [Authorize(Roles = "Manager")] () =>
            {
                return "Manager Only";
            });
            app.MapGet("/ManagerOrEmployee", [Authorize(Roles = "Manager, Employee")] () =>
            {
                return "Manager Or Employee";
            });
            app.MapGet("/CustomerOnly", [Authorize(Roles = "Customer")] () =>
            {
                return "Customer Only";
            });
            return app;
        }
    }
}
