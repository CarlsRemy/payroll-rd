import type {ReactNode} from 'react';
import Heading from '@theme/Heading';
import styles from './styles.module.css';

type FeatureItem = {
  title: string;
  description: string;
};

const FeatureList: FeatureItem[] = [
  {
    title: 'Aportes a la TSS',
    description:
      'Calcula las deducciones del empleado y los aportes del empleador para AFP, SFS y riesgos laborales (SRL), respetando los topes de cotización.',
  },
  {
    title: 'Retención de ISR',
    description:
      'Aplica la escala anual progresiva del ISR y permite proporcionar una escala propia cuando necesites utilizar otros tramos.',
  },
  {
    title: 'Salario neto',
    description:
      'Obtén en una sola llamada el salario bruto, las deducciones de AFP y SFS, el ISR mensual, el total descontado y el neto.',
  },
];

function Feature({title, description}: FeatureItem) {
  return (
    <div className="col col--4">
      <article className={styles.featureCard}>
        <Heading as="h2">{title}</Heading>
        <p>{description}</p>
      </article>
    </div>
  );
}

export default function HomepageFeatures(): ReactNode {
  return (
    <section className={styles.features}>
      <div className="container">
        <div className="row">
          {FeatureList.map((feature) => (
            <Feature key={feature.title} {...feature} />
          ))}
        </div>
      </div>
    </section>
  );
}
