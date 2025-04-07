import { useFetch } from "../../lib/hooks";
import classNames from "classnames/bind";
import styles from "./index.module.css";
import commonStyles from "../../index.module.css";
import { TEXT, ENTER_EMAIL, ENTER } from "../../lib/constants";
import VandyIcon from "../../assets/icons/vandy.svg";
import { toast } from "react-toastify";
import { useRef, useState } from "react";
const cx = classNames.bind({ ...styles, ...commonStyles });

export const Home = () => {
  const { post } = useFetch({
    dependencies: [],
    host: process.env.REACT_APP_HOST_URL,
  });
  const emailRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(null);

  // cleanup function for progress interval
  const cleanupProgress = () => {
    if (progressRef.current) {
      clearInterval(progressRef.current);
      progressRef.current = null;
    }
  };

  // this function fires when the user clicks on the 'Enter' button
  const onEnter = async () => {
    if (emailRef.current.value === "")
      toast("Please provide your email to enter.");
    else {
      setIsLoading(true);
      setProgress(0);

      // update our progress percentage by 15% every 1/2 second
      progressRef.current = setInterval(() => {
        setProgress((prev) => Math.min(prev + 15, 99));
      }, 500);

      try {
        const res = await post({
          route: "/auth/magiclogin",
          params: { destination: emailRef.current.value },
          credentials: "include"
        });

        // clear interval immediately when API returns
        cleanupProgress();

        setProgress(100);
        // delay execution of function call to show 100% completion
        await new Promise((resolve) => setTimeout(resolve, 200));
        
        // reset states
        setIsLoading(false);
        setProgress(0);

        if (res.success) {
          toast(
            "Magic link sent! Please check your email and click the link to proceed"
          );
        } else {
          toast("Error sending magic link");
        }
      } catch (err) {
        cleanupProgress();
        setIsLoading(false);
        setProgress(0);
        toast("Error sending magic link");
      }
    }
  };

  return (
    <div
      className={cx(styles.block, commonStyles.defaultFloatingDiv)}
      data-testid="home-wrapper"
    >
      <div className={cx(styles.caption)} data-testid="home-title">
        {TEXT.APP_TITLE}
      </div>
      <img
        src={VandyIcon}
        className={cx(styles.vandyIcon, commonStyles.defaultIcon)}
        data-testid="home-img"
      />
      <div className={cx(styles.info)}>
        <input
          className={cx(styles.input)}
          placeholder={ENTER_EMAIL}
          ref={emailRef}
          disabled={isLoading}
        />
      </div>
      <div className={cx(styles.info)}>
        <div
          className={cx(commonStyles.defaultButton, styles.enter, { [styles.enterLoading]: isLoading })}
          onClick={!isLoading ? onEnter : undefined}
        >
          {isLoading ? `Processing ${progress}%` : ENTER}
        </div>
      </div>
    </div>
  );
};
