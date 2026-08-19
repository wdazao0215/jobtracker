using JobTracker.Common;
using MediatR;

namespace JobTracker.Modules.Jobs.Application.Abstractions.Messaging;

public interface ICommand : IRequest<Result>
{
}

public interface ICommand<TResponse> : IRequest<Result<TResponse>>
{
}
