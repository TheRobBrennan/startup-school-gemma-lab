from fastapi import FastAPI

app = FastAPI(title="Startup School Gemma Lab API")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/greeting")
def greeting() -> dict[str, str]:
    return {"message": "Hello from the Startup School Gemma Lab API"}
