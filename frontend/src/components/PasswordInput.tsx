'use client';

import { useState } from 'react';

interface PasswordInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  showStrength?: boolean;
  showRequirements?: boolean; // ⚠️ NUEVA PROP
  minLength?: number;
  maxLength?: number;
}

export default function PasswordInput({
  value,
  onChange,
  placeholder = '••••••••',
  label = 'Contraseña',
  showStrength = true,
  showRequirements = true, // ⚠️ Default true
  minLength = 8,
  maxLength = 15,
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  const validations = {
    minLength: value.length >= minLength,
    maxLength: value.length <= maxLength && value.length > 0,
    hasUppercase: /[A-Z]/.test(value),
    hasLowercase: /[a-z]/.test(value),
    hasNumber: /[0-9]/.test(value),
    hasSpecial: /[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/`~;']/.test(value),
  };

  const getStrength = () => {
    const passed = Object.values(validations).filter(Boolean).length;
    if (passed <= 2) return { level: 'weak', color: 'bg-red-500', text: 'Débil', percent: 33 };
    if (passed <= 4) return { level: 'medium', color: 'bg-yellow-500', text: 'Media', percent: 66 };
    if (passed === 6) return { level: 'strong', color: 'bg-green-500', text: 'Fuerte', percent: 100 };
    return { level: 'good', color: 'bg-blue-500', text: 'Buena', percent: 80 };
  };

  const strength = getStrength();
  const allValid = Object.values(validations).every(Boolean);

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-blue-100 mb-1">
        {label}
      </label>

      <div className="relative">
        <input
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full px-4 py-3 pr-12 bg-white/5 border rounded-lg text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 transition ${
            value.length === 0
              ? 'border-white/20 focus:ring-blue-500'
              : allValid
              ? 'border-green-500/50 focus:ring-green-500'
              : 'border-red-500/50 focus:ring-red-500'
          }`}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-300 hover:text-white transition"
          tabIndex={-1}
        >
          {showPassword ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          )}
        </button>
      </div>

      {/* Barra de fuerza */}
      {showStrength && value.length > 0 && (
        <div className="space-y-1">
          <div className="flex justify-between items-center text-xs">
            <span className="text-blue-200">Fortaleza:</span>
            <span className={`font-semibold ${
              strength.level === 'weak' ? 'text-red-400' :
              strength.level === 'medium' ? 'text-yellow-400' :
              strength.level === 'good' ? 'text-blue-400' :
              'text-green-400'
            }`}>
              {strength.text}
            </span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-full ${strength.color} transition-all duration-300`}
              style={{ width: `${strength.percent}%` }}
            />
          </div>
        </div>
      )}

      {/* Lista de requisitos (solo si showRequirements = true) */}
      {showRequirements && value.length > 0 && (
        <div className="bg-white/5 rounded-lg p-3 border border-white/10">
          <p className="text-xs text-blue-200 mb-2 font-medium">Requisitos de la contraseña:</p>
          <div className="grid grid-cols-2 gap-1.5">
            <RequirementItem met={validations.minLength} text={`Mín. ${minLength} caracteres`} />
            <RequirementItem met={validations.maxLength} text={`Máx. ${maxLength} caracteres`} />
            <RequirementItem met={validations.hasUppercase} text="Mayúscula (A-Z)" />
            <RequirementItem met={validations.hasLowercase} text="Minúscula (a-z)" />
            <RequirementItem met={validations.hasNumber} text="Número (0-9)" />
            <RequirementItem met={validations.hasSpecial} text="Carácter especial (!@#$...)" />
          </div>
        </div>
      )}
    </div>
  );
}

function RequirementItem({ met, text }: { met: boolean; text: string }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      {met ? (
        <svg className="w-4 h-4 text-green-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        <svg className="w-4 h-4 text-red-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      )}
      <span className={met ? 'text-green-300' : 'text-red-300'}>{text}</span>
    </div>
  );
}