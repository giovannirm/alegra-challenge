import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms'
import { ValidateKey } from '@shared/enums/validators.enum'

export function HasLowerCaseValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const value = control.value
        if (!value) return null

        const has = /[a-z]/.test(value)
        return has ? null : { [ValidateKey.HAS_NOT_LOWER_CASE]: true }
    }
}
