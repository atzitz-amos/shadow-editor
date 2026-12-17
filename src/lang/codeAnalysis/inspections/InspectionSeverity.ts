/**
 *
 * @author Atzitz Amos
 * @date 6/1/2026
 * @since 1.0.0
 */
export enum InspectionSeverity {
    CONSIDERATION = "consideration",
    WEAK_WARNING = "weak-warning",
    WARNING = "warning",
    ERROR = "error"
}


export function severityToNumber(severity: InspectionSeverity): number {
    switch (severity) {
        case InspectionSeverity.CONSIDERATION:
            return 0;
        case InspectionSeverity.WEAK_WARNING:
            return 1;
        case InspectionSeverity.WARNING:
            return 2;
        case InspectionSeverity.ERROR:
            return 3;
    }
}