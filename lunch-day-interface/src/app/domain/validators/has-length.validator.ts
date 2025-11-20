import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms'
import { ValidateKey } from '@shared/enums/validators.enum'

export function hasLengthValidator(length: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const value = control.value
        if (!value) return null

        const has = value.length >= length && value.length <= length
        return has ? null : { [ValidateKey.HAS_LENGTH]: { requiredLength: length } }
    }
}
