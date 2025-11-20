import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms'
import { ValidateKey } from '@shared/enums/validators.enum'

export function minLengthValidator(minLength: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const value = control.value
        if (!value) return null

        const has = value.length >= minLength
        return has ? null : { [ValidateKey.MIN_LENGTH_CUSTOM]: { requiredLength: minLength } }
    }
}
