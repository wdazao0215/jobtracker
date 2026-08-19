namespace JobTracker.Common;
public class Result 
{
    public bool IsSuccess { get; }
    public bool IsFailure => !IsSuccess;
    public Error Error { get; }

    protected Result(bool isSuccess, Error error)
    {
        if (isSuccess && error != Error.None)
            throw new InvalidOperationException($"A result cannot be successful and contain an error. Error: {error}");
        if (!isSuccess && error == Error.None)
            throw new InvalidOperationException($"A result cannot be failure and not contain an error.");

        IsSuccess = isSuccess;
        Error = error;
    }

    public static Result Success() => new Result(true, Error.None);
    public static Result Failure(Error error) => new Result(false, error);
    public static Result<T> Success<T>(T value) => new Result<T>(true, Error.None, value);
    public static Result<T> Failure<T>(Error error) => new Result<T>(false, error, default!);
}

public class Result<T> : Result
{
    private readonly T _value;

    protected internal Result(bool isSuccess, Error error, T value) : base(isSuccess, error)
    {
        _value = value;
    }

    public T Value
    {
        get
        {
            if (!IsSuccess)
                throw new InvalidOperationException();

            return _value;
        }
    }
}