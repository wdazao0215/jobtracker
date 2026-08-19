using JobTracker.Common;
using Microsoft.AspNetCore.Http;

namespace JobTracker.Modules.Jobs.Presentation;

public static class ResultExtensions
{
    /// <summary>
    /// Traduce el Result del dominio a una respuesta HTTP. El Code del error
    /// decide el status: el dominio no sabe nada de HTTP, la frontera si.
    /// </summary>
    public static IResult ToProblemDetails(this Result result)
    {
        if (result.IsSuccess)
        {
            throw new InvalidOperationException("A successful result cannot be converted to a problem.");
        }

        return Results.Problem(
            statusCode: GetStatusCode(result.Error),
            title: result.Error.Code,
            detail: result.Error.Message);
    }

    private static int GetStatusCode(Error error) => error.Code switch
    {
        "Job.NotFound" => StatusCodes.Status404NotFound,
        _ => StatusCodes.Status400BadRequest
    };
}
