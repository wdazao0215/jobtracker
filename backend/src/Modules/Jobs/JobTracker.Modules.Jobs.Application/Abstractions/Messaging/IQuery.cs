using JobTracker.Common;
using MediatR;

namespace JobTracker.Modules.Jobs.Application.Abstractions.Messaging;

public interface IQuery<TResponse> : IRequest<Result<TResponse>>
{
}
