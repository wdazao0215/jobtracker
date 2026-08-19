using JobTracker.Common;
using MediatR;

namespace JobTracker.Modules.Jobs.Application.Abstractions.Messaging;

public interface IQueryHandler<TQuery, TResponse> : IRequestHandler<TQuery, Result<TResponse>>
    where TQuery : IQuery<TResponse>
{
}
