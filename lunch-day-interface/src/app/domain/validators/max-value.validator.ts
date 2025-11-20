import { AbstractControl } from '@angular/forms'
import { ValidateKey } from '@shared/enums/validators.enum'

export function maxValueValidator(maxValue: number) {
    return (control: AbstractControl) => {
        const value = control.value
        if (!value) return null

        const isValid = value <= maxValue
        return isValid ? null : { [ValidateKey.MAX_VALUE]: true }
    }
}
