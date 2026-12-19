export const DEG = Math.PI / 180;

export type StressInput = {
  sigmaX: number;
  sigmaY: number;
  tauXY: number;
  thetaDeg: number;
};

export type StressResult = {
  center: number;
  radius: number;
  sigma1: number;
  sigma2: number;
  thetaP1: number | null;
  thetaP2: number | null;
  tauMax: number;
  thetaTauPositive: number | null;
  thetaTauNegative: number | null;
  sigmaN: number;
  sigmaM: number;
  tauN: number;
};

/** Map an angle to [0, 180), since stress/strain directions are 180-degree periodic. */
export function normalize180(angleDeg: number): number {
  return ((angleDeg % 180) + 180) % 180;
}

/**
 * Plane-stress transformation.
 * Normal stress is positive in tension. theta is the CCW angle of the selected
 * plane NORMAL from +x. tauN is positive on the +n face in the +m direction,
 * where m is n rotated 90 degrees CCW.
 */
export function analyzeStress(input: StressInput): StressResult {
  const { sigmaX: x, sigmaY: y, tauXY: t, thetaDeg } = input;
  const theta = thetaDeg * DEG;
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const center = (x + y) / 2;
  const a = (x - y) / 2;
  const radius = Math.hypot(a, t);
  const directionDefined = radius > 1e-12;
  const rawThetaP1 = directionDefined ? 0.5 * Math.atan2(t, a) / DEG : null;
  const thetaP1 = rawThetaP1 === null ? null : normalize180(rawThetaP1);

  const sigmaN = x * c * c + y * s * s + 2 * t * s * c;
  const sigmaM = x * s * s + y * c * c - 2 * t * s * c;
  const tauN = -a * Math.sin(2 * theta) + t * Math.cos(2 * theta);

  return {
    center,
    radius,
    sigma1: center + radius,
    sigma2: center - radius,
    thetaP1,
    thetaP2: thetaP1 === null ? null : normalize180(thetaP1 + 90),
    tauMax: radius,
    thetaTauPositive: thetaP1 === null ? null : normalize180(thetaP1 - 45),
    thetaTauNegative: thetaP1 === null ? null : normalize180(thetaP1 + 45),
    sigmaN,
    sigmaM,
    tauN,
  };
}

export type RosetteType = "rectangular" | "delta";

export type RosetteInput = {
  type: RosetteType;
  gauge1Micro: number;
  gauge2Micro: number;
  gauge3Micro: number;
  youngsModulusGPa: number;
  poissonRatio: number;
};

export type RosetteResult = {
  angles: [number, number, number];
  epsilonXMicro: number;
  epsilonYMicro: number;
  gammaXYMicro: number;
  epsilonCenterMicro: number;
  epsilonRadiusMicro: number;
  epsilon1Micro: number;
  epsilon2Micro: number;
  thetaP1: number | null;
  thetaP2: number | null;
  shearModulusMPa: number;
  sigmaX: number;
  sigmaY: number;
  tauXY: number;
  sigma1: number;
  sigma2: number;
};

export function rosetteAngles(type: RosetteType): [number, number, number] {
  return type === "rectangular" ? [0, 45, 90] : [0, 60, 120];
}

/** Normal strain along a direction, with all strain arguments in microstrain. */
export function normalStrainAt(
  epsilonXMicro: number,
  epsilonYMicro: number,
  gammaXYMicro: number,
  angleDeg: number,
): number {
  const angle = angleDeg * DEG;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return epsilonXMicro * c * c + epsilonYMicro * s * s + gammaXYMicro * s * c;
}

export function validateRosetteInput(input: RosetteInput): string | null {
  const values = [
    input.gauge1Micro,
    input.gauge2Micro,
    input.gauge3Micro,
    input.youngsModulusGPa,
    input.poissonRatio,
  ];
  if (values.some((value) => !Number.isFinite(value))) return "Enter finite numeric values in every field.";
  if (input.youngsModulusGPa <= 0) return "Young’s modulus must be greater than zero.";
  if (input.poissonRatio <= -1 || input.poissonRatio >= 0.5) {
    return "For a stable isotropic material, Poisson’s ratio must satisfy −1 < ν < 0.5.";
  }
  return null;
}

/**
 * Strain rosette reduction and plane-stress isotropic linear elasticity.
 * Gauge strains are microstrain; E is GPa; calculated stresses are MPa.
 * gammaXY is ENGINEERING shear strain (gamma = 2 * epsilon_xy).
 */
export function analyzeRosette(input: RosetteInput): RosetteResult {
  const { gauge1Micro: e0, gauge2Micro: eA, gauge3Micro: eB } = input;
  let epsilonXMicro = e0;
  let epsilonYMicro: number;
  let gammaXYMicro: number;

  if (input.type === "rectangular") {
    // gauges: 0, 45, 90 degrees
    epsilonYMicro = eB;
    gammaXYMicro = 2 * eA - e0 - eB;
  } else {
    // gauges: 0, 60, 120 degrees
    epsilonYMicro = (2 * eA + 2 * eB - e0) / 3;
    gammaXYMicro = 2 * (eA - eB) / Math.sqrt(3);
  }

  const epsilonCenterMicro = (epsilonXMicro + epsilonYMicro) / 2;
  const a = (epsilonXMicro - epsilonYMicro) / 2;
  const tensorShearMicro = gammaXYMicro / 2;
  const epsilonRadiusMicro = Math.hypot(a, tensorShearMicro);
  const epsilon1Micro = epsilonCenterMicro + epsilonRadiusMicro;
  const epsilon2Micro = epsilonCenterMicro - epsilonRadiusMicro;
  const directionDefined = epsilonRadiusMicro > 1e-12;
  const rawTheta = directionDefined ? 0.5 * Math.atan2(tensorShearMicro, a) / DEG : null;
  const thetaP1 = rawTheta === null ? null : normalize180(rawTheta);

  const E = input.youngsModulusGPa * 1000; // GPa -> MPa
  const nu = input.poissonRatio;
  const ex = epsilonXMicro * 1e-6;
  const ey = epsilonYMicro * 1e-6;
  const gamma = gammaXYMicro * 1e-6;
  const e1 = epsilon1Micro * 1e-6;
  const e2 = epsilon2Micro * 1e-6;
  const shearModulusMPa = E / (2 * (1 + nu));

  const sigmaX = E / (1 - nu * nu) * (ex + nu * ey);
  const sigmaY = E / (1 - nu * nu) * (ey + nu * ex);
  const tauXY = shearModulusMPa * gamma;
  const sigma1 = E / (1 - nu * nu) * (e1 + nu * e2);
  const sigma2 = E / (1 - nu * nu) * (e2 + nu * e1);

  return {
    angles: rosetteAngles(input.type),
    epsilonXMicro,
    epsilonYMicro,
    gammaXYMicro,
    epsilonCenterMicro,
    epsilonRadiusMicro,
    epsilon1Micro,
    epsilon2Micro,
    thetaP1,
    thetaP2: thetaP1 === null ? null : normalize180(thetaP1 + 90),
    shearModulusMPa,
    sigmaX,
    sigmaY,
    tauXY,
    sigma1,
    sigma2,
  };
}
