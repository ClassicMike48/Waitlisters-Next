type databaseConfig = {
    url: string,
    password: string
}

process.loadEnvFile("./.env");

function envOrThrow(key: string){
    //Check env object for secret value
    const value = process.env[key];
    //Crash if secret doesn't exist
    if(!value){
        throw new Error(`Environment variable ${key} is not set or failed to load. Ensure secret exists to avoid errors`);
    }
    return value;
}

export const dbConfig: databaseConfig = {
    url: envOrThrow("DATABASE_URL"),
    password: envOrThrow("DATABASE_PASSWORD")
}