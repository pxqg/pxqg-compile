import classNames from 'classnames/bind';
import { useEffect, useRef, useState } from 'react';
import { MOBILE } from '../../constants';
import { useWindowSize } from '../../hooks';
import PropTypes from 'prop-types';
import styles from './index.module.css';
const cx = classNames.bind(styles);

// A toggle that contains two tabs
export const Tabs = (props) => {
    const {
        tabs,
        customContainerClass,
        customTabClass,
        onChange,
        select,
        disable = false,
    } = props;
    const [selected, setSelected] = useState(select || tabs[0]);
    const firstRender = useRef(true);
    const isMobile = useWindowSize().type === MOBILE;

    useEffect(() => {
        if(firstRender.current) {
            firstRender.current = false;
        }
        else if(typeof onChange === 'function') onChange(selected);
    }, [selected]);

    const onClickTab = (tab) => setSelected(tab);

    return <div 
        className={cx(styles.container, customContainerClass, { [styles.mobile]: isMobile })}
        data-testid='tabs-wrapper'
    >
        {tabs.map((tab, i) => {
            return <span
                key={tab}
                className={cx(styles.tab, customTabClass, {
                    [styles.selected]: selected === tab,
                    [styles.mobile]: isMobile
                })}
                onClick={disable ? null : () => onClickTab(tab)}
                data-testid={`tabs-single-tab-${i}`}
            >
                {tab}
            </span>
        })}
    </div>
}

Tabs.propTypes = {
    tabs: PropTypes.array.isRequired, // contains the text for all tabs
    customContainerClass: PropTypes.string, // classname of the wrapper of the tabs
    customTabClass: PropTypes.string, // classname of each tab
    onChange: PropTypes.func, // callback that triggers when tab selection changes
    select: PropTypes.string, // set the tab to be selected
    disable: PropTypes.bool, // if the component is read-only
}