import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms'
import { ValidateKey } from '@shared/enums/validators.enum'

export function maxLengthValidator(maxLength: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const value = control.value
        if (!value) return null

        const has = value.length <= maxLength
        return has ? null : { [ValidateKey.MAX_LENGTH_CUSTOM]: { requiredLength: maxLength } }
    }
}
