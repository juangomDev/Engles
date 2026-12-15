import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { App } from '../src/App';
import { resetStorageCacheForTests } from '../src/lib/storage';

describe('Unified Android & PC Study App UI flows', () => {
  beforeEach(() => {
    localStorage.clear();
    resetStorageCacheForTests();
  });

  it('renders Hoy with Modo Tiempos Muertos + Continue Today and navigates a complete 4-block session', () => {
    render(<App />);

    expect(screen.getByRole('button', { name: /Abrir Modo tiempos muertos/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continuar hoy/i })).toBeInTheDocument();

    // Open Day 1 via Continue Today
    fireEvent.click(screen.getByRole('button', { name: /Continuar hoy/i }));
    expect(screen.getByText(/Saludar y presentarte con naturalidad/i)).toBeInTheDocument();

    // Block 2 (Input + Chunks)
    fireEvent.click(screen.getByRole('button', { name: /2\.\s*Input y Chunks/i }));
    expect(screen.getAllByText(/Linking/i).length).toBeGreaterThan(0);

    // Block 3 (Guion + Hide English + Role B)
    fireEvent.click(screen.getByRole('button', { name: /3\.\s*Guion y Shadowing/i }));
    fireEvent.click(screen.getByRole('button', { name: /Practicar Rol B/i }));
    const curtains = screen.getAllByRole('button', { name: /Revelar inglés/i });
    expect(curtains).toHaveLength(5);
    fireEvent.click(curtains[0]);
    expect(screen.getAllByRole('button', { name: /Revelar inglés/i })).toHaveLength(4);

    // Block 4 (Output + complete session)
    fireEvent.click(screen.getByRole('button', { name: /4\.\s*Output activo/i }));
    fireEvent.change(screen.getByLabelText(/Tu borrador en inglés/i), {
      target: { value: "Hi! I'm Carlos from Lima." },
    });
    fireEvent.click(screen.getByRole('button', { name: /Marcar sesión completada/i }));
    expect(screen.getByText(/Tu progreso y categoría SRS quedaron actualizados/i)).toBeInTheDocument();
  });

  it('runs Modo Tiempos Muertos (5-min SRS Burst + Silent Commute Mini-Quiz)', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Abrir Modo tiempos muertos/i }));
    expect(screen.getByRole('heading', { name: /Modo tiempos muertos/i })).toBeInTheDocument();

    // Start 10-card SRS burst
    fireEvent.click(screen.getAllByRole('button', { name: /Empezar ráfaga SRS/i })[0]);
    fireEvent.click(screen.getByRole('button', { name: /Mostrar respuesta/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Bien/i }));
    expect(screen.getByRole('heading', { name: /Ráfaga SRS/i })).toBeInTheDocument();

    // Switch to Silent Commute Quiz (no mic needed)
    fireEvent.click(screen.getByRole('button', { name: /Mini-quiz silencioso/i }));
    expect(screen.getByText(/Pregunta 1 de 5/i)).toBeInTheDocument();
  });

  it('shows all 8 SRS categories unlocked by default, supports practicing any category freely, and Sentence Mining', () => {
    render(<App />);

    fireEvent.click(screen.getAllByRole('button', { name: /^SRS/i })[0]);
    expect(screen.getByTestId('srs-cat-cat-01-saludos')).toBeInTheDocument();
    expect(screen.getByTestId('srs-cat-cat-06-cafe-restaurante')).toBeInTheDocument();
    expect(screen.getByTestId('srs-cat-cat-08-ciudad-planes')).toBeInTheDocument();

    // Practice an inactive category freely (Cafetería y restaurante)
    const cafeCard = screen.getByTestId('srs-cat-cat-06-cafe-restaurante');
    fireEvent.click(within(cafeCard).getByRole('button', { name: /Practicar ahora/i }));
    expect(screen.getByText(/Practicando categoría: Cafetería y restaurante/i)).toBeInTheDocument();

    // Return to deck and add a personal Sentence Mining phrase
    fireEvent.click(screen.getByRole('button', { name: /Volver a categorías/i }));
    fireEvent.change(screen.getByLabelText(/Oración en inglés/i), {
      target: { value: 'I figured it out!' },
    });
    fireEvent.change(screen.getByLabelText(/Significado en español/i), {
      target: { value: '¡Ya lo resolví!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Guardar en mi mazo SRS/i }));
    expect(screen.getAllByText('I figured it out!').length).toBeGreaterThan(0);
  });

  it('navigates to Ruta (12 weeks) and grades Week 1 exam (fail remediation and 100% pass) + Stage 1 exam', () => {
    render(<App />);

    fireEvent.click(screen.getAllByRole('button', { name: /^Ruta$/i })[0]);
    expect(screen.getByText(/^Semana 1$/i)).toBeInTheDocument();
    expect(screen.getByText(/^Semana 12$/i)).toBeInTheDocument();

    // Fail empty exam -> shows clickable remediation
    fireEvent.click(screen.getAllByRole('button', { name: /Examen Semana 1/i })[0]);
    fireEvent.click(screen.getByRole('button', { name: /Entregar y calificar examen/i }));
    const failRegion = screen.getByTestId('exam-results');
    expect(within(failRegion).getByText(/Aún falta reforzar/i)).toBeInTheDocument();
    expect(
      within(failRegion).getAllByRole('button', { name: /Repasar Semana 1 · Día/i }).length
    ).toBeGreaterThan(0);

    // Retry and pass 100%
    fireEvent.click(screen.getByRole('button', { name: /Reintentar examen/i }));
    fireEvent.click(screen.getByRole('button', { name: /Saludando de forma casual y presentándose/i }));
    fireEvent.click(screen.getByRole('button', { name: /Que repitas y hables un poco más despacio/i }));
    fireEvent.click(screen.getByRole('button', { name: /lucia\.garcia@gmail\.com/i }));
    fireEvent.click(screen.getByRole('button', { name: /\$4\.50 y abren hasta las 8:30/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /Pregunta si es tu primera vez y aclara que es gratis/i })
    );
    fireEvent.click(screen.getByRole('button', { name: /Excuse me, what does that mean\?/i }));
    fireEvent.click(screen.getByRole('button', { name: /Do you take card or cash only\?/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /Nice to meet you too! Have a great day\./i })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Could you' }));
    fireEvent.click(screen.getByRole('button', { name: 'say that' }));
    fireEvent.click(screen.getByRole('button', { name: 'again,' }));
    fireEvent.click(screen.getByRole('button', { name: 'please?' }));
    fireEvent.click(screen.getByRole('button', { name: 'What time' }));
    fireEvent.click(screen.getByRole('button', { name: 'do you' }));
    fireEvent.click(screen.getByRole('button', { name: 'close' }));
    fireEvent.click(screen.getByRole('button', { name: 'today?' }));
    for (const cb of screen.getAllByRole('checkbox')) {
      fireEvent.click(cb);
    }
    fireEvent.click(screen.getByRole('button', { name: /Entregar y calificar examen/i }));
    expect(within(screen.getByTestId('exam-results')).getByText(/¡Aprobado con 100%!/i)).toBeInTheDocument();
  });

  it('configures reminders and optional progressive locks inside Ajustes', () => {
    render(<App />);

    fireEvent.click(screen.getAllByRole('button', { name: /^Ajustes$/i })[0]);
    expect(screen.getByRole('heading', { name: /Ajustes y recordatorios/i })).toBeInTheDocument();

    // Progressive locks OFF by default; turning it ON locks uncompleted categories in SRS view
    const lockToggle = screen.getByLabelText(/Activar candados progresivos en categorías SRS/i);
    expect(lockToggle).not.toBeChecked();
    fireEvent.click(lockToggle);
    expect(lockToggle).toBeChecked();

    fireEvent.click(screen.getAllByRole('button', { name: /^SRS/i })[0]);
    const cafeCard = screen.getByTestId('srs-cat-cat-06-cafe-restaurante');
    expect(within(cafeCard).getByText(/Bloqueada hasta completar/i)).toBeInTheDocument();
  });
});
