namespace Domain;

public class DataStoreException(string message, Exception inner) : Exception(message, inner);
