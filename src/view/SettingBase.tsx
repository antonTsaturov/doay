import { useState, useEffect } from 'react'
import {
    Card, Divider, Typography, Switch, Button, ButtonGroup,
    FormControl, Select, MenuItem, SelectChangeEvent
} from '@mui/material'

import { useTheme } from '../context/ThemeProvider.tsx'
import { readAppConfig, saveAppConfig } from '../util/invoke.ts'
import { DEFAULT_APP_CONFIG } from "../util/config.ts"
import { isAutoStartEnabled, saveAutoStart } from "../util/tauri.ts"
import { useDebounce } from "../hook/useDebounce.ts"

import { useTranslation } from 'react-i18next'


export default () => {
    const { t, i18n } = useTranslation()

    const {mode, toggleMode} = useTheme()
    const handleTheme = (newMode: 'light' | 'dark' | 'system') => {
        toggleMode(newMode as 'light' | 'dark' | 'system')
    }

    const [autoStart, setAutoStart] = useState(false)
    const [config, setConfig] = useState<AppConfig>(DEFAULT_APP_CONFIG)
    const loadConfig = useDebounce(async () => {
        const newConfig = await readAppConfig()
        if (newConfig) setConfig({...DEFAULT_APP_CONFIG, ...newConfig})

        setAutoStart(await isAutoStartEnabled())
    }, 100)
    useEffect(loadConfig, [])

    const handleAutoStart = async (value: boolean) => {
        setAutoStart(value)
        await saveAutoStart(value)
    }

    const handleAppLogLevel = async (event: SelectChangeEvent) => {
        const value = event.target.value as AppConfig['app_log_level']
        setConfig(prevConfig => ({...prevConfig, app_log_level: value}))
        window.__APP_LOG_LEVEL__ = value
        await saveAppConfig('set_app_log_level', value)
    }

    const handleAppLanguage = async (event: SelectChangeEvent) => {
        const lang = event.target.value as string
        setConfig(prevConfig => ({...prevConfig, app_lang: lang}))
        await i18n.changeLanguage(lang)
    }

    return (
        <Card>
            <div className="flex-between p2">
                <Typography variant="body1">{t('settings.appearance')}</Typography>
                <ButtonGroup variant="contained">
                    <Button onClick={() => handleTheme('light')} variant={mode === 'light' ? 'contained' : 'outlined'}>{t('settings.light')}</Button>
                    <Button onClick={() => handleTheme('dark')} variant={mode === 'dark' ? 'contained' : 'outlined'}>{t('settings.dark')}</Button>
                    <Button onClick={() => handleTheme('system')} variant={mode === 'system' ? 'contained' : 'outlined'}>{t('settings.system')}</Button>
                </ButtonGroup>
            </div>
            <Divider/>
            <div className="flex-between p2">
                <Typography variant="body1">{t('settings.start_up')}</Typography>
                <Switch checked={autoStart} onChange={e => handleAutoStart(e.target.checked)}/>
            </div>
            <Divider/>
            <div className="flex-between p2">
                <Typography variant="body1">{t('settings.log_level')}</Typography>
                <FormControl sx={{minWidth: 120}} size="small">
                    <Select value={config.app_log_level} onChange={handleAppLogLevel}>
                        <MenuItem value="none">{t('settings.none')}</MenuItem>
                        <MenuItem value="error">{t('settings.error')}</MenuItem>
                        <MenuItem value="warn">{t('settings.warn')}</MenuItem>
                        <MenuItem value="info">{t('settings.info')}</MenuItem>
                        <MenuItem value="debug">{t('settings.debug')}</MenuItem>
                        <MenuItem value="trace">{t('settings.trace')}</MenuItem>
                    </Select>
                </FormControl>
            </div>
            <Divider/>
            <div className="flex-between p2">
                <Typography variant="body1">{t('settings.language')}</Typography>
                <FormControl sx={{minWidth: 120}} size="small">
                    <Select value={i18n.language} onChange={handleAppLanguage}>
                        <MenuItem value="en">{t('settings.en')}</MenuItem>
                        <MenuItem value="ch">{t('settings.ch')}</MenuItem>
                    </Select>
                </FormControl>
            </div>
        </Card>
    )
}
