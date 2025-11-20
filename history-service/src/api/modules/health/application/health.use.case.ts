export class HealthUseCase {
    health() {
        return { timestamp: new Date().toISOString() }
    }
}