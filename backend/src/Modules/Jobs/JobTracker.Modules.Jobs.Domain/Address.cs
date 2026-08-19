namespace JobTracker.Modules.Jobs.Domain;

using System.Collections.Generic;
using JobTracker.Common;

public sealed class Address : ValueObject
{
    public string Street { get; }
    public string City { get; }
    public string State { get; }
    public string ZipCode { get; }
    public double Latitude { get; }
    public double Longitude { get; }

    private Address(string street, string city, string state, string zipCode, double latitude, double longitude)
    {
        Street = street;
        City = city;
        State = state;
        ZipCode = zipCode;
        Latitude = latitude;
        Longitude = longitude;
    }

    public static Result<Address> Create(string street, string city, string state, string zipCode, double latitude, double longitude)
    {
        if (string.IsNullOrWhiteSpace(street))
            return Result.Failure<Address>(AddressErrors.StreetRequired);

        if (string.IsNullOrWhiteSpace(city))
            return Result.Failure<Address>(AddressErrors.CityRequired);

        if (string.IsNullOrWhiteSpace(state))
            return Result.Failure<Address>(AddressErrors.StateRequired);

        if (string.IsNullOrWhiteSpace(zipCode))
            return Result.Failure<Address>(AddressErrors.ZipCodeRequired);


        if (latitude < -90 || latitude > 90)
            return Result.Failure<Address>(AddressErrors.LatitudeOutOfRange);

        if (longitude < -180 || longitude > 180)
            return Result.Failure<Address>(AddressErrors.LongitudeOutOfRange);

        var address = new Address(street, city, state, zipCode, latitude, longitude);
        return Result.Success(address);
    }

    protected override IEnumerable<object?> GetEqualityComponents()
    {
        yield return Street;
        yield return City;
        yield return State;
        yield return ZipCode;
        yield return Latitude;
        yield return Longitude;
    }
}

public static class AddressErrors
{
    public static Error StreetRequired => new Error("StreetRequired", "Street is required.");
    public static Error CityRequired => new Error("CityRequired", "City is required.");
    public static Error StateRequired => new Error("StateRequired", "State is required.");
    public static Error ZipCodeRequired => new Error("ZipCodeRequired", "Zip code is required.");
    public static Error LatitudeOutOfRange => new Error("LatitudeOutOfRange", "Latitude is out of range.");
    public static Error LongitudeOutOfRange => new Error("LongitudeOutOfRange", "Longitude is out of range.");

}