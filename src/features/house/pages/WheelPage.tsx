import { Link } from 'react-router-dom';
import { PunishmentList } from '../../punishments/PunishmentList';
import { SuggestPunishmentForm } from '../../punishments/SuggestPunishmentForm';
import { MyPunishments } from '../../tracking/MyPunishments';
import { SpinPanel } from '../../wheel/SpinPanel';
import { useHouseContext } from '../HouseLayout';
import { SheriffFooter } from '../SheriffFooter';

export function WheelPage() {
  const { house } = useHouseContext();

  const intro = (
    <>
      <p className="sf-kicker">By order of the house of {house.name}</p>
      <h2 className="sf-hero-title mt-3 text-[56px] sm:text-[80px] lg:text-[96px]">
        Spin the
        <br />
        Wheel
      </h2>
      <p className="sf-spaced mt-4">Face your fate</p>
      <p className="mt-6 max-w-md text-lg leading-snug">
        Step up, give it a spin, and take whatever punishment fate deals you. Your poster goes up on the{' '}
        <Link to={`/house/${house.id}/bounties`} className="underline decoration-1 underline-offset-2">
          Wanted List
        </Link>{' '}
        the moment it lands.
      </p>
    </>
  );

  return (
    <div className="sf-page">
      {/* SpinPanel renders the hero, then its children, which can trigger rerolls on the wheel. */}
      <SpinPanel houseId={house.id} intro={intro}>
        <section className="sf-section sf-pad shade py-14">
          <h3 className="sf-heading mb-8 text-4xl sm:text-5xl">Your Charges</h3>
          <MyPunishments houseId={house.id} userId={house.membership.userId} />
        </section>

        <section id="on-the-wheel" className="sf-section sf-pad py-14">
          <h3 className="sf-heading text-4xl sm:text-5xl">On the Wheel</h3>
          <p className="mt-2 max-w-lg">Every punishment the wheel can deal, and the odds of each.</p>
          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_minmax(0,380px)]">
            <PunishmentList houseId={house.id} me={house.membership} />
            <SuggestPunishmentForm houseId={house.id} me={house.membership} />
          </div>
        </section>
      </SpinPanel>

      <SheriffFooter houseName={house.name} houseCreatedAt={house.createdAt} />
    </div>
  );
}
