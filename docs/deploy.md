# Deploy

One VM, one non-sudo user per project (`ssgldeploy`) with its own rootless Docker and its own SSH key. Never
reuse another project's key.

1. `ssh-keygen -t ed25519 -f ~/.ssh/ssgl_oracle_deploy -C ssgldeploy`
2. `cp ~/.ssh/ssgl_oracle_deploy.pub infra/oracle-cloud/` and commit it
3. Put `ORACLE_VM_IP` in `.env`, then `make provision`
4. In Cloudflare, create a tunnel routing `startup-school-gemma-lab.example.com` to `http://web:3000`, copy its token, `make tunnel-token`
5. `make deploy`
6. For deploy on merge: create the `preview` GitHub environment with secrets `DEPLOY_SSH_KEY` and `VM_IP`, then set
   the repository variable `DEPLOY_ENABLED` to `true`
7. Add the UptimeRobot monitor, and the Discord webhook in the repository's Settings > Webhooks
